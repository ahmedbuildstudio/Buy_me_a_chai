import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GitHubProvider from 'next-auth/providers/github';
import GoogleProvider from 'next-auth/providers/google';
import DiscordProvider from 'next-auth/providers/discord';
import bcrypt from 'bcryptjs';
import dbConnect from '@/app/lib/db';
import User from '@/app/lib/models/User';

// Check if OAuth providers are configured
const hasGitHub = !!(process.env.GITHUB_ID || process.env.GITHUB_CLIENT_ID) && !!(process.env.GITHUB_SECRET || process.env.GITHUB_CLIENT_SECRET);
const hasGoogle = !!(process.env.GOOGLE_CLIENT_ID) && !!(process.env.GOOGLE_CLIENT_SECRET);
const hasDiscord = !!(process.env.DISCORD_CLIENT_ID) && !!(process.env.DISCORD_CLIENT_SECRET);

console.log('🔧 OAuth Providers Status:');
console.log('✅ GitHub:', hasGitHub ? 'Configured' : '❌ Missing');
console.log('✅ Google:', hasGoogle ? 'Configured' : '❌ Missing');
console.log('✅ Discord:', hasDiscord ? 'Configured' : '❌ Missing');

// Build providers array with only configured providers
const providers = [];

// GitHub Provider
if (hasGitHub) {
  providers.push(
    GitHubProvider({
      clientId: process.env.GITHUB_ID || process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_SECRET || process.env.GITHUB_CLIENT_SECRET,
      profile(profile) {
        return {
          id: profile.id.toString(),
          name: profile.name || profile.login,
          email: profile.email,
          image: profile.avatar_url,
        };
      },
    })
  );
} else {
  console.warn('⚠️ GitHub OAuth not configured - skipping');
}

// Google Provider
if (hasGoogle) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: "select_account",
          access_type: "offline",
          response_type: "code",
        },
      },
    })
  );
} else {
  console.warn('⚠️ Google OAuth not configured - skipping');
}

// Discord Provider
if (hasDiscord) {
  providers.push(
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
      authorization: {
        params: {
          scope: 'identify email',
        },
      },
      profile(profile) {
        return {
          id: profile.id,
          name: profile.username,
          email: profile.email,
          image: `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png`,
        };
      },
    })
  );
} else {
  console.warn('⚠️ Discord OAuth not configured - skipping');
}

// Always add Credentials Provider
providers.push(
  CredentialsProvider({
    name: 'credentials',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Password', type: 'password' },
      isSignup: { label: 'isSignup', type: 'text' },
      name: { label: 'Name', type: 'text' },
      displayName: { label: 'Display Name', type: 'text' },
      username: { label: 'Username', type: 'text' },
      pageSlug: { label: 'Page Slug', type: 'text' },
    },
    async authorize(credentials) {
      try {
        console.log('🔄 Authorizing credentials for:', credentials?.email);
        
        await dbConnect();
        console.log('✅ Database connected for authorization');

        const { email, password, isSignup, name, displayName, username, pageSlug } = credentials;

        if (isSignup === 'true') {
          console.log('📝 Processing signup for:', email);
          
          const existingUser = await User.findOne({ email });
          if (existingUser) {
            console.log('❌ User already exists:', email);
            throw new Error('Email already registered');
          }

          const baseSlug = username || pageSlug || name.toLowerCase().replace(/\s+/g, '');
          let finalSlug = baseSlug;
          let counter = 1;
          
          while (await User.findOne({ $or: [{ username: finalSlug }, { pageSlug: finalSlug }] })) {
            finalSlug = `${baseSlug}${counter}`;
            counter++;
          }

          const hashedPassword = await bcrypt.hash(password, 10);
          
          const user = await User.create({
            name,
            email,
            password: hashedPassword,
            displayName: displayName || name,
            username: finalSlug,
            pageSlug: finalSlug,
            provider: 'credentials',
            onboardingCompleted: true,
            onboardingStep: 3,
            lastLogin: new Date(),
          });

          console.log('✅ User created successfully:', user.email);

          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            image: user.image || null,
            displayName: user.displayName,
            username: user.username,
            pageSlug: user.pageSlug,
            onboardingCompleted: user.onboardingCompleted,
            provider: 'credentials',
          };
        } else {
          console.log('🔐 Processing login for:', email);
          
          const user = await User.findOne({ email }).select('+password');
          
          if (!user) {
            console.log('❌ No account found with email:', email);
            throw new Error('No account found with this email');
          }

          if (!user.password) {
            console.log('❌ Account uses social login:', email);
            throw new Error('This account uses social login. Please sign in with your provider.');
          }

          const isPasswordValid = await bcrypt.compare(password, user.password);
          
          if (!isPasswordValid) {
            console.log('❌ Invalid password for:', email);
            throw new Error('Invalid email or password');
          }

          user.lastLogin = new Date();
          await user.save();

          console.log('✅ Login successful for:', user.email);

          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            image: user.image || null,
            displayName: user.displayName || user.name,
            username: user.username || null,
            pageSlug: user.pageSlug || null,
            onboardingCompleted: user.onboardingCompleted || false,
            provider: user.provider || 'credentials',
          };
        }
      } catch (error) {
        console.error('❌ Authorization error:', error.message);
        throw error;
      }
    },
  })
);

export const authOptions = {
  trustHost: true,
  secret: process.env.NEXTAUTH_SECRET,
  useSecureCookies: process.env.NODE_ENV === 'production',
  debug: true,

  providers,

  callbacks: {
    async redirect({ url, baseUrl }) {
      console.log('🔀 Redirect called:', { url, baseUrl });
      
      // Handle relative URLs
      if (url.startsWith('/')) {
        return `${baseUrl}${url}`;
      }
      
      // Handle same-origin URLs
      try {
        if (new URL(url).origin === baseUrl) {
          return url;
        }
      } catch (e) {
        // If URL parsing fails, treat as relative
        return `${baseUrl}/dashboard`;
      }
      
      // Default to dashboard
      return `${baseUrl}/dashboard`;
    },

    async signIn({ user, account, profile }) {
      console.log('🔐 SignIn called:', { provider: account?.provider, user: user?.email });
      
      // Skip if no account or user
      if (!account || !user) {
        console.error('❌ Missing account or user data');
        return false;
      }

      try {
        await dbConnect();
        console.log('✅ Database connected for signIn');

        // === GITHUB OAUTH ===
        if (account.provider === 'github') {
          console.log('🔄 Processing GitHub login for:', user.email);
          
          if (!user.email) {
            console.error('❌ GitHub user has no email');
            return false;
          }

          let existingUser = await User.findOne({ githubId: user.id });

          if (existingUser) {
            console.log('✅ Found existing GitHub user:', existingUser.email);
            
            existingUser.lastLogin = new Date();
            existingUser.name = user.name || existingUser.name;
            existingUser.email = user.email || existingUser.email;
            existingUser.image = user.image || existingUser.image;
            existingUser.githubUsername = profile?.login || existingUser.githubUsername;
            existingUser.githubAvatar = user.image || existingUser.githubAvatar;
            await existingUser.save();
            
            user.id = existingUser._id.toString();
            user.name = existingUser.name;
            user.email = existingUser.email;
            user.image = existingUser.image;
            user.displayName = existingUser.displayName || existingUser.name;
            user.username = existingUser.username || null;
            user.pageSlug = existingUser.pageSlug || null;
            user.onboardingCompleted = existingUser.onboardingCompleted || false;
            user.provider = 'github';
            
            console.log('✅ GitHub user updated successfully');
            return true;
          }

          existingUser = await User.findOne({ email: user.email });

          if (existingUser) {
            console.log('✅ Found existing user with email, linking GitHub:', user.email);
            
            existingUser.githubId = user.id;
            existingUser.githubUsername = profile?.login || existingUser.githubUsername;
            existingUser.githubAvatar = user.image || existingUser.githubAvatar;
            existingUser.provider = 'github';
            existingUser.lastLogin = new Date();
            existingUser.name = user.name || existingUser.name;
            existingUser.image = user.image || existingUser.image;
            await existingUser.save();
            
            user.id = existingUser._id.toString();
            user.name = existingUser.name;
            user.email = existingUser.email;
            user.image = existingUser.image;
            user.displayName = existingUser.displayName || existingUser.name;
            user.username = existingUser.username || null;
            user.pageSlug = existingUser.pageSlug || null;
            user.onboardingCompleted = existingUser.onboardingCompleted || false;
            user.provider = 'github';
            
            console.log('✅ GitHub linked to existing account successfully');
            return true;
          }

          console.log('🔄 Creating new user for GitHub:', user.email);
          
          const baseSlug = (user.name || user.email?.split('@')[0] || 'user').toLowerCase().replace(/\s+/g, '');
          let finalSlug = baseSlug;
          let counter = 1;
          
          while (await User.findOne({ $or: [{ username: finalSlug }, { pageSlug: finalSlug }] })) {
            finalSlug = `${baseSlug}${counter}`;
            counter++;
          }

          const newUser = await User.create({
            name: user.name || user.email?.split('@')[0] || 'GitHub User',
            email: user.email,
            githubId: user.id,
            githubUsername: profile?.login || user.name,
            githubAvatar: user.image,
            image: user.image,
            provider: 'github',
            displayName: user.name || user.email?.split('@')[0] || 'GitHub User',
            username: finalSlug,
            pageSlug: finalSlug,
            onboardingCompleted: false,
            lastLogin: new Date(),
          });
          
          user.id = newUser._id.toString();
          user.name = newUser.name;
          user.email = newUser.email;
          user.image = newUser.image;
          user.displayName = newUser.displayName;
          user.username = newUser.username;
          user.pageSlug = newUser.pageSlug;
          user.onboardingCompleted = false;
          user.provider = 'github';
          
          console.log('✅ New GitHub user created successfully');
          return true;
        }

        // === GOOGLE OAUTH ===
        if (account.provider === 'google') {
          console.log('🔄 Processing Google login for:', user.email);
          
          if (!user.email) {
            console.error('❌ Google user has no email');
            return false;
          }

          let existingUser = await User.findOne({ googleId: user.id });

          if (existingUser) {
            existingUser.lastLogin = new Date();
            existingUser.name = user.name || existingUser.name;
            existingUser.email = user.email || existingUser.email;
            existingUser.image = user.image || existingUser.image;
            await existingUser.save();
            
            user.id = existingUser._id.toString();
            user.name = existingUser.name;
            user.email = existingUser.email;
            user.image = existingUser.image;
            user.displayName = existingUser.displayName || existingUser.name;
            user.username = existingUser.username || null;
            user.pageSlug = existingUser.pageSlug || null;
            user.onboardingCompleted = existingUser.onboardingCompleted || false;
            user.provider = 'google';
            
            console.log('✅ Google user updated successfully');
            return true;
          }

          existingUser = await User.findOne({ email: user.email });

          if (existingUser) {
            existingUser.googleId = user.id;
            existingUser.provider = 'google';
            existingUser.lastLogin = new Date();
            existingUser.name = user.name || existingUser.name;
            existingUser.image = user.image || existingUser.image;
            await existingUser.save();
            
            user.id = existingUser._id.toString();
            user.name = existingUser.name;
            user.email = existingUser.email;
            user.image = existingUser.image;
            user.displayName = existingUser.displayName || existingUser.name;
            user.username = existingUser.username || null;
            user.pageSlug = existingUser.pageSlug || null;
            user.onboardingCompleted = existingUser.onboardingCompleted || false;
            user.provider = 'google';
            
            console.log('✅ Google linked to existing account successfully');
            return true;
          }

          const baseSlug = (user.name || user.email?.split('@')[0] || 'user').toLowerCase().replace(/\s+/g, '');
          let finalSlug = baseSlug;
          let counter = 1;
          
          while (await User.findOne({ $or: [{ username: finalSlug }, { pageSlug: finalSlug }] })) {
            finalSlug = `${baseSlug}${counter}`;
            counter++;
          }

          const newUser = await User.create({
            name: user.name || user.email?.split('@')[0] || 'Google User',
            email: user.email,
            googleId: user.id,
            image: user.image,
            provider: 'google',
            displayName: user.name || user.email?.split('@')[0] || 'Google User',
            username: finalSlug,
            pageSlug: finalSlug,
            onboardingCompleted: false,
            lastLogin: new Date(),
          });
          
          user.id = newUser._id.toString();
          user.name = newUser.name;
          user.email = newUser.email;
          user.image = newUser.image;
          user.displayName = newUser.displayName;
          user.username = newUser.username;
          user.pageSlug = newUser.pageSlug;
          user.onboardingCompleted = false;
          user.provider = 'google';
          
          console.log('✅ New Google user created successfully');
          return true;
        }

        // === DISCORD OAUTH ===
        if (account.provider === 'discord') {
          console.log('🔄 Processing Discord login for:', user.email);
          
          if (!user.email) {
            console.error('❌ Discord user has no email');
            return false;
          }

          let existingUser = await User.findOne({ discordId: user.id });

          if (existingUser) {
            existingUser.lastLogin = new Date();
            existingUser.name = user.name || existingUser.name;
            existingUser.email = user.email || existingUser.email;
            existingUser.image = user.image || existingUser.image;
            await existingUser.save();
            
            user.id = existingUser._id.toString();
            user.name = existingUser.name;
            user.email = existingUser.email;
            user.image = existingUser.image;
            user.displayName = existingUser.displayName || existingUser.name;
            user.username = existingUser.username || null;
            user.pageSlug = existingUser.pageSlug || null;
            user.onboardingCompleted = existingUser.onboardingCompleted || false;
            user.provider = 'discord';
            
            console.log('✅ Discord user updated successfully');
            return true;
          }

          existingUser = await User.findOne({ email: user.email });

          if (existingUser) {
            existingUser.discordId = user.id;
            existingUser.provider = 'discord';
            existingUser.lastLogin = new Date();
            existingUser.name = user.name || existingUser.name;
            existingUser.image = user.image || existingUser.image;
            await existingUser.save();
            
            user.id = existingUser._id.toString();
            user.name = existingUser.name;
            user.email = existingUser.email;
            user.image = existingUser.image;
            user.displayName = existingUser.displayName || existingUser.name;
            user.username = existingUser.username || null;
            user.pageSlug = existingUser.pageSlug || null;
            user.onboardingCompleted = existingUser.onboardingCompleted || false;
            user.provider = 'discord';
            
            console.log('✅ Discord linked to existing account successfully');
            return true;
          }

          const baseSlug = (user.name || user.email?.split('@')[0] || 'user').toLowerCase().replace(/\s+/g, '');
          let finalSlug = baseSlug;
          let counter = 1;
          
          while (await User.findOne({ $or: [{ username: finalSlug }, { pageSlug: finalSlug }] })) {
            finalSlug = `${baseSlug}${counter}`;
            counter++;
          }

          const newUser = await User.create({
            name: user.name || user.email?.split('@')[0] || 'Discord User',
            email: user.email,
            discordId: user.id,
            image: user.image,
            provider: 'discord',
            displayName: user.name || user.email?.split('@')[0] || 'Discord User',
            username: finalSlug,
            pageSlug: finalSlug,
            onboardingCompleted: false,
            lastLogin: new Date(),
          });
          
          user.id = newUser._id.toString();
          user.name = newUser.name;
          user.email = newUser.email;
          user.image = newUser.image;
          user.displayName = newUser.displayName;
          user.username = newUser.username;
          user.pageSlug = newUser.pageSlug;
          user.onboardingCompleted = false;
          user.provider = 'discord';
          
          console.log('✅ New Discord user created successfully');
          return true;
        }

        // === CREDENTIALS PROVIDER ===
        if (account.provider === 'credentials') {
          console.log('✅ Credentials login successful for:', user.email);
          return true;
        }

        // If we get here, provider is not supported
        console.error('❌ Unsupported provider:', account.provider);
        return false;

      } catch (error) {
        console.error('❌ SignIn error:', error.message);
        console.error('❌ Error stack:', error.stack);
        return false;
      }
    },

    async session({ session, token }) {
      console.log('📝 Session callback called for:', session?.user?.email);
      
      try {
        if (token?.id) {
          await dbConnect();
          console.log('✅ Database connected for session');
          
          const dbUser = await User.findById(token.id).lean();

          if (dbUser) {
            console.log('✅ User found in database:', dbUser.email);
            
            session.user.id = dbUser._id.toString();
            session.user.name = dbUser.name;
            session.user.email = dbUser.email;
            session.user.image = dbUser.image || null;
            session.user.provider = dbUser.provider || 'credentials';
            session.user.role = dbUser.role || 'user';
            session.user.username = dbUser.username || null;
            session.user.displayName = dbUser.displayName || dbUser.name;
            session.user.pageSlug = dbUser.pageSlug || null;
            session.user.bio = dbUser.bio || null;
            session.user.coverImage = dbUser.coverImage || null;
            session.user.profileImage = dbUser.profileImage || dbUser.image || null;
            session.user.onboardingCompleted = dbUser.onboardingCompleted || false;
            session.user.onboardingStep = dbUser.onboardingStep || 0;
            
            console.log('📊 Session user data:', {
              id: session.user.id,
              email: session.user.email,
              displayName: session.user.displayName,
              username: session.user.username,
              pageSlug: session.user.pageSlug,
              onboardingCompleted: session.user.onboardingCompleted,
            });
          } else {
            console.warn('⚠️ User not found in database for id:', token.id);
            session.user.id = token.id;
            session.user.provider = token.provider || 'credentials';
            session.user.onboardingCompleted = false;
          }
        } else {
          console.warn('⚠️ No token ID in session callback');
          session.user.provider = token?.provider || 'credentials';
          session.user.onboardingCompleted = false;
        }
      } catch (error) {
        console.error('❌ Session callback error:', error.message);
        session.user.onboardingCompleted = false;
      }
      
      return session;
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.provider = user.provider || 'credentials';
        token.onboardingCompleted = user.onboardingCompleted || false;
      }
      return token;
    },
  },

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60,
  },

  pages: {
    signIn: '/authentication',
    error: '/authentication',
  },

  secret: process.env.NEXTAUTH_SECRET,
};

// Create the handler
const handler = NextAuth(authOptions);

// Export the handler for GET and POST
export { handler as GET, handler as POST };