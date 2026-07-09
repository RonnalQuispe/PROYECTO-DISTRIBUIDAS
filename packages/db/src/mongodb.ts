import mongoose, { Schema, Document } from 'mongoose';

// Conexión a MongoDB
export async function connectMongoDB(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/delivery';
  
  if (mongoose.connection.readyState >= 1) {
    return;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('✅ Conectado exitosamente a MongoDB Atlas');
  } catch (error) {
    console.error('❌ Error al conectar a MongoDB:', error);
    throw error;
  }
}

// Interfaz para el Documento en Mongoose
export interface IDriverLocationDocument extends Document {
  driverId: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  status: 'active' | 'inactive' | 'delivering';
  lastUpdated: Date;
}

// Esquema de Mongoose
export const DriverLocationSchema = new Schema<IDriverLocationDocument>({
  driverId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'delivering'],
    default: 'active',
    index: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

// Índice geoespacial 2dsphere en el campo 'location'
DriverLocationSchema.index({ location: '2dsphere' });

// Modelo de Mongoose
export const DriverLocationModel = mongoose.model<IDriverLocationDocument>(
  'DriverLocation',
  DriverLocationSchema,
  'driver_locations'
);
