import mongoose from 'mongoose';

const StorySchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Member',
      required: true,
      unique: true,
    },
    storyTitle: { type: String, required: true, trim: true },
    storyDescription: { type: String, required: true, trim: true },
    storyImage: { type: String, trim: true },
  },
  { timestamps: true },
);

export const Story = mongoose.model('Story', StorySchema);
