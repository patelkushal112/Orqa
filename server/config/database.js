import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Determine environment (default to 'development' if not set)
const environment = process.env.NODE_ENV || 'development';
dotenv.config({ path: `.env.${environment}` });


const uri = process.env.MONGO_URI;
  
mongoose.connect(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const connection = mongoose.connection;

// Initialize GridFS bucket
let gridFSBucket;
connection.once('open', () => {
  gridFSBucket = new mongoose.mongo.GridFSBucket(connection.db, {
    bucketName: 'curriculum'
  });
});

connection.on('connected', () => {
  console.log(`Connected to MongoDB database`);
});

connection.on('error', (err) => {
  console.error(`MongoDB Connection Error for`, err);
});

export const usersDB = connection.useDb('Users');
export const mathDB = connection.useDb('Math');
export { gridFSBucket };