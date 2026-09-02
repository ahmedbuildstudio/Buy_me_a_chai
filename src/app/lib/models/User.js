import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    displayName: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      select: false,
    },
    googleId: {
      type: String,
      sparse: true,
    },
    githubId: {
      type: String,
      sparse: true,
    },
    discordId: {
      type: String,
      sparse: true,
    },
    provider: {
      type: String,
      enum: ['credentials', 'google', 'github', 'discord'],
      default: 'credentials',
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
    },
    pageSlug: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      trim: true,
    },
    image: {
      type: String,
      trim: true,
    },
    profileImage: {
      type: String,
      trim: true,
    },
    coverImage: {
      type: String,
      trim: true,
    },
    bannerUrl: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    totalEarnings: {
      type: Number,
      default: 0,
      min: 0,
    },
    availableBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalSupporters: {
      type: Number,
      default: 0,
      min: 0,
    },
    pageViews: {
      type: Number,
      default: 0,
      min: 0,
    },
    recentSupporters: {
      type: Array,
      default: [],
    },
    goals: {
      type: Array,
      default: [],
    },
    donationBreakdown: {
      oneChai: { type: Number, default: 0, min: 0 },
      threeChai: { type: Number, default: 0, min: 0 },
      fivePlusChai: { type: Number, default: 0, min: 0 },
    },
    monthlyEarnings: {
      type: Array,
      default: [1200, 2100, 1800, 4500, 2800, 7200, 3500, 6100, 2400, 9200, 5800, 8100],
    },
    peakDay: {
      type: String,
      default: 'Saturday',
      trim: true,
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    onboardingStep: {
      type: Number,
      default: 0,
      min: 0,
      max: 3,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ✅ REMOVED pre('save') middleware - timestamps handles this automatically

// Don't return password in queries
UserSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

// Virtuals
UserSchema.virtual('fullName').get(function() {
  return this.displayName || this.name || '';
});

UserSchema.virtual('profileUrl').get(function() {
  return this.pageSlug ? `/creator/${this.pageSlug}` : null;
});

// Static methods
UserSchema.statics.findByEmailOrUsername = function(identifier) {
  return this.findOne({
    $or: [
      { email: identifier.toLowerCase() },
      { username: identifier.toLowerCase() },
      { pageSlug: identifier.toLowerCase() },
    ],
  });
};

// Instance methods
UserSchema.methods.updateStats = async function(stats) {
  if (stats.totalEarnings) this.totalEarnings += stats.totalEarnings;
  if (stats.availableBalance) this.availableBalance += stats.availableBalance;
  if (stats.totalSupporters) this.totalSupporters += stats.totalSupporters;
  if (stats.pageViews) this.pageViews += stats.pageViews;
  if (stats.recentSupporters) {
    this.recentSupporters = [...stats.recentSupporters, ...this.recentSupporters].slice(0, 10);
  }
  if (stats.donationBreakdown) {
    this.donationBreakdown.oneChai += stats.donationBreakdown.oneChai || 0;
    this.donationBreakdown.threeChai += stats.donationBreakdown.threeChai || 0;
    this.donationBreakdown.fivePlusChai += stats.donationBreakdown.fivePlusChai || 0;
  }
  return this.save();
};

// Prevent model overwrite
const User = mongoose.models.User || mongoose.model('User', UserSchema);

export default User;