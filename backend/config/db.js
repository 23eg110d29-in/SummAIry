const mongoose = require('mongoose');

const buildAtlasFallbackUris = (primaryUri) => {
  const uris = [primaryUri];

  if (primaryUri.startsWith('mongodb+srv://')) {
    const standard = primaryUri.replace(
      'mongodb+srv://',
      'mongodb://'
    ).replace('@cluster.', '@cluster.').replace(
      /\.mongodb\.net\//,
      '.mongodb.net:27017/'
    );
    if (!uris.includes(standard)) uris.push(standard);
  } else if (primaryUri.startsWith('mongodb://') && primaryUri.includes('.mongodb.net')) {
    const srv = primaryUri
      .replace('mongodb://', 'mongodb+srv://')
      .replace(':27017', '');
    if (!uris.includes(srv)) uris.push(srv);
  }

  return uris;
};

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI?.trim();
  if (!primaryUri) {
    console.error('CRITICAL: MONGO_URI is missing in backend/.env');
    process.exit(1);
  }

  const uris = [
    ...buildAtlasFallbackUris(primaryUri),
    ...(process.env.NODE_ENV !== 'production'
      ? ['mongodb://127.0.0.1:27017/ai_summarizer']
      : []),
  ];

  const uniqueUris = [...new Set(uris)];

  for (let i = 0; i < uniqueUris.length; i += 1) {
    const uri = uniqueUris[i];
    const label =
      i === 0 ? 'primary' : uri.includes('127.0.0.1') ? 'local' : 'alternate';

    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000,
      });
      console.log(`MongoDB Connected (${label}): ${conn.connection.host} / ${conn.connection.name}`);
      return conn;
    } catch (error) {
      console.warn(`MongoDB ${label} failed: ${error.message}`);
    }
  }

  if (process.env.NODE_ENV === 'production') {
    console.error('Could not connect to MongoDB. Fix MONGO_URI and Atlas Network Access.');
    process.exit(1);
  }

  console.warn('-------------------------------------------------------');
  console.warn('Server will start WITHOUT MongoDB (development only).');
  console.warn('Atlas fix: Network Access → Add IP Address → Allow from anywhere');
  console.warn('Then restart: npm run dev');
  console.warn('-------------------------------------------------------');
  return null;
};

module.exports = connectDB;
