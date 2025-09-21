import mongoose from "mongoose";
import { Schema } from "mongoose";

const eventSchema = new Schema(
  {
    organizer : { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    participants: { type: [String], required: true },
  },
  { timestamps: true } // <-- Use this option
);

const Event = mongoose.model("Event", eventSchema);

export default Event;
