import mongoose from 'mongoose';
import dns from 'node:dns';

const configureMongoDnsFallback = async (mongoUri) => {
  if (!mongoUri?.startsWith('mongodb+srv://')) return;

  try {
    const hostname = mongoUri
      .replace('mongodb+srv://', '')
      .split('@')
      .pop()
      .split('/')[0];

    await dns.promises.resolveSrv(`_mongodb._tcp.${hostname}`);
  } catch (error) {
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      dns.setServers(['1.1.1.1', '8.8.8.8']);
      console.warn('[Database] Local DNS SRV lookup failed; using public DNS fallback.');
    }
  }
};

export const connectDB = async () => {
  try {
    await configureMongoDnsFallback(process.env.MONGO_URI);
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      autoIndex: true,
    });
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`[Database] Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};
