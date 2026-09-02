import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import bcrypt from 'bcryptjs';
import { authOptions } from '../[...nextauth]/route';
import dbConnect from '@/app/lib/db';
import User from '@/app/lib/models/User';

export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    await dbConnect();

    const updateData = { ...body, updatedAt: new Date() };

    if (body.password) {
      updateData.password = await bcrypt.hash(body.password, 10);
    }

    // Log the update for debugging
    console.log('🔄 Updating user:', session.user.id);
    console.log('📝 Update data:', updateData);

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      session.user.id,
      { 
        $set: updateData
      },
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

    console.log('✅ User updated successfully:', updatedUser.email);

    return NextResponse.json({
      user: updatedUser.toJSON(),
      message: 'User updated successfully'
    });

  } catch (error) {
    console.error('❌ Update error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}