import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbConnect from '../../../lib/db';
import User from '../../../lib/models/User';

/**
 * GET /api/dashboard/settings
 * Returns the authenticated user's creator profile data
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.user.id).lean();

    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    return Response.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        image: user.image,
        username: user.username,
        displayName: user.displayName,
        bio: user.bio,
        coverImage: user.coverImage,
        profileImage: user.profileImage,
        bannerUrl: user.bannerUrl,
        pageSlug: user.pageSlug,
        onboardingCompleted: user.onboardingCompleted,
        onboardingStep: user.onboardingStep,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('❌ Settings GET error:', error);
    return Response.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

/**
 * PUT /api/dashboard/settings
 * Update the authenticated user's creator profile
 */
export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const body = await request.json();
    const { username, displayName, bio, coverImage, profileImage, bannerUrl } = body;

    const user = await User.findById(session.user.id);
    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    // Validate username uniqueness if changing
    if (username && username.toLowerCase() !== user.username) {
      const slug = username.toLowerCase();
      const existingUser = await User.findOne({
        $or: [
          { username: slug },
          { pageSlug: slug },
        ],
        _id: { $ne: session.user.id },
      });
      if (existingUser) {
        return Response.json({ error: 'Username already taken' }, { status: 409 });
      }
      user.username = slug;
      user.pageSlug = slug;
    }

    if (displayName !== undefined) user.displayName = displayName;
    if (bio !== undefined) user.bio = bio;
    if (coverImage !== undefined) user.coverImage = coverImage;
    if (profileImage !== undefined) user.profileImage = profileImage;
    if (bannerUrl !== undefined) user.bannerUrl = bannerUrl;

    await user.save();

    return Response.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        username: user.username,
        displayName: user.displayName,
        bio: user.bio,
        coverImage: user.coverImage,
        profileImage: user.profileImage,
        bannerUrl: user.bannerUrl,
        pageSlug: user.pageSlug,
      },
    });
  } catch (error) {
    console.error('❌ Settings PUT error:', error);
    return Response.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
