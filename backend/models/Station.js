import mongoose from 'mongoose';

const stationSchema = new mongoose.Schema({
  // We use 'id' from the old data, but MongoDB will also add its own '_id'
  id: { type: Number, required: true, unique: true }, 
  name: { type: String, required: true },
  address: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  status: { type: String, required: true, default: "Available" },
  busy: { type: Number, required: true, default: 0},
  total_checks: { type: Number, required: true, default: 0 },
  total_occupied: { type: Number, required: true, default: 0 }
});

const Station = mongoose.model('Station', stationSchema);

export default Station;
