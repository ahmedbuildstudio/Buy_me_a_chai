import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbConnect from '@/app/lib/db';
import User from '@/app/lib/models/User';

// GET user profile and stats
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const user = await User.findById(session.user.id);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Initialize with empty/default values for new accounts
    const defaultSupporters = [];
    const defaultBreakdown = { oneChai: 0, threeChai: 0, fivePlusChai: 0 };

    // Ensure stats are initialized to zero/empty for new accounts if missing
    if (user.totalEarnings == null) user.totalEarnings = 0;
    if (user.availableBalance == null) user.availableBalance = 0;
    if (user.totalSupporters == null) user.totalSupporters = 0;
    if (user.pageViews == null) user.pageViews = 0;
    if (!Array.isArray(user.recentSupporters)) user.recentSupporters = [];
    if (!user.donationBreakdown) user.donationBreakdown = defaultBreakdown;
    if (!Array.isArray(user.monthlyEarnings) || user.monthlyEarnings.length === 0) {
      user.monthlyEarnings = Array(12).fill(0);
    }
    if (!user.peakDay) user.peakDay = ''; // no default peak day
    await user.save();

    // Return user data with stats
    return NextResponse.json({
      user: {
        id: user._id,
        name: user.name,
        displayName: user.displayName,
        email: user.email,
        username: user.username,
        pageSlug: user.pageSlug,
        bio: user.bio,
        image: user.image,
        profileImage: user.profileImage,
        coverImage: user.coverImage,
        bannerUrl: user.bannerUrl,
        phone: user.phone,
        onboardingCompleted: user.onboardingCompleted,
        onboardingStep: user.onboardingStep,
        goals: user.goals || [],
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      stats: {
        totalEarnings: user.totalEarnings || 0,
        availableBalance: user.availableBalance || 0,
        totalSupporters: user.totalSupporters || 0,
        pageViews: user.pageViews || 0,
        recentSupporters: user.recentSupporters || [],
        goals: user.goals || [],
        donationBreakdown: user.donationBreakdown || {
          oneChai: 0,
          threeChai: 0,
          fivePlusChai: 0,
        },
        monthlyEarnings: user.monthlyEarnings || [],
        peakDay: user.peakDay || '',
      }
    });

  } catch (error) {
    console.error('❌ Error fetching user profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT update user profile
export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    await dbConnect();

    // Log the update for debugging
    console.log('🔄 Updating user profile:', session.user.id);
    console.log('📝 Update data:', body);

    const existingUser = await User.findById(session.user.id);
    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Build update object with only provided fields
    const updateData = {};
    const allowedFields = [
      'displayName', 'bio', 'profileImage', 'coverImage', 
      'bannerUrl', 'pageSlug', 'username', 'phone',
      'onboardingStep', 'onboardingCompleted',
      'availableBalance', 'totalEarnings', 'totalSupporters', 'pageViews',
      'recentSupporters', 'goals', 'donationBreakdown', 'monthlyEarnings', 'peakDay'
    ];
    
    allowedFields.forEach(field => {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    });

    if (body.withdrawAmount !== undefined) {
      const withdrawalAmount = Number(body.withdrawAmount);
      if (!Number.isFinite(withdrawalAmount) || withdrawalAmount <= 0) {
        return NextResponse.json(
          { error: 'Invalid withdrawal amount' },
          { status: 400 }
        );
      }

      if (withdrawalAmount > Number(existingUser.availableBalance || 0)) {
        return NextResponse.json(
          { error: 'Insufficient balance for withdrawal' },
          { status: 400 }
        );
      }

      updateData.availableBalance = Number(existingUser.availableBalance || 0) - withdrawalAmount;
      // Also deduct from total earnings to reflect total funds after withdrawal
      updateData.totalEarnings = Number(existingUser.totalEarnings || 0) - withdrawalAmount;
    }
    
    // Always update the timestamp
    updateData.updatedAt = new Date();

    const updatedUser = await User.findByIdAndUpdate(
      session.user.id,
      { $set: updateData },
      { 
        new: true, 
        runValidators: true,
        context: 'query'
      }
    );

    if (!updatedUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    console.log('✅ User profile updated successfully:', updatedUser.email);

    return NextResponse.json({
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        displayName: updatedUser.displayName,
        email: updatedUser.email,
        username: updatedUser.username,
        pageSlug: updatedUser.pageSlug,
        bio: updatedUser.bio,
        image: updatedUser.image,
        profileImage: updatedUser.profileImage,
        coverImage: updatedUser.coverImage,
        bannerUrl: updatedUser.bannerUrl,
        phone: updatedUser.phone,
        onboardingCompleted: updatedUser.onboardingCompleted,
        onboardingStep: updatedUser.onboardingStep,
        goals: updatedUser.goals || [],
      },
      message: 'Profile updated successfully'
    });

  } catch (error) {
    console.error('❌ Error updating user profile:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}