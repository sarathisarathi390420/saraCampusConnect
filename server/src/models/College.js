import mongoose from 'mongoose';

const collegeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    shortCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    departments: {
      type: [String],
      default: [
        'Computer Science',
        'Information Technology',
        'Electronics & Communication',
        'Electrical Engineering',
        'Mechanical Engineering',
        'Civil Engineering',
      ],
    },
  },
  { timestamps: true }
);

export const College = mongoose.model('College', collegeSchema);
