import mongoose from "mongoose";

const buddySchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending"
    }
  },
  {
    timestamps: true
  }
);

// ❗ Prevent duplicate requests between same two users
buddySchema.index(
  { requester: 1, receiver: 1 },
  { unique: true }
);

const Buddy = mongoose.model("Buddy", buddySchema);

export default Buddy;