import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';
import dbConnect from '../../lib/db';
import User from '../../lib/models/User';

/**
 * POST /api/creator-signup
 * Save creator onboarding data (Steps 1-3)
 * Requires: authenticated session
 */
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return Response.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const body = await request.json();
    const {
      username,
      displayName,
      email,
      bio,
      coverImage,
      profileImage,
      bannerUrl,
      step,
    } = body;

    // Validate required fields based on step
    if (step === 1 && (!username || !displayName || !email)) {
      return Response.json(
        { error: 'Missing required fields for step 1' },
        { status: 400 }
      );
    }

    if (step === 2 && (!bio || !coverImage || !profileImage)) {
      return Response.json(
        { error: 'Missing required fields for step 2' },
        { status: 400 }
      );
    }

    // Find the current user
    const user = await User.findById(session.user.id);

    if (!user) {
      return Response.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if username is already taken (if changing username)
    if (username && username !== user.username) {
      const existingUser = await User.findOne({
        username: username.toLowerCase(),
        _id: { $ne: session.user.id },
      });

      if (existingUser) {
        return Response.json(
          { error: 'Username already taken' },
          { status: 409 }
        );
      }
    }

    // Update user based on step
    if (step === 1) {
      user.username = username.toLowerCase();
      user.displayName = displayName;
      user.email = email;
      user.pageSlug = username.toLowerCase();
      user.onboardingStep = 1;
    } else if (step === 2) {
      user.bio = bio;
      user.coverImage = coverImage;
      user.profileImage = profileImage;
      user.bannerUrl = bannerUrl;
      user.onboardingStep = 2;
    } else if (step === 3) {
      // Final step - mark onboarding complete
      user.onboardingCompleted = true;
      user.onboardingStep = 3;
    }

    await user.save();

    return Response.json(
      {
        success: true,
        message: `Step ${step} saved successfully`,
        user: {
          id: user._id,
          username: user.username,
          displayName: user.displayName,
          pageSlug: user.pageSlug,
          onboardingStep: user.onboardingStep,
          onboardingCompleted: user.onboardingCompleted,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('❌ Creator signup error:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
