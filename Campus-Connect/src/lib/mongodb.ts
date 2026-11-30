import { MongoClient, ServerApiVersion } from 'mongodb';

const uri = process.env.MONGODB_URI;

let clientPromise: Promise<MongoClient> | undefined;

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

const options = {
  autoSelectFamily: false,
  connectTimeoutMS: 8000,
  serverSelectionTimeoutMS: 8000,
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
};

function createClientPromise(): Promise<MongoClient> {
  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
  }

  const nextClient = new MongoClient(uri, options);
  return (async (): Promise<MongoClient> => {
    try {
      console.log('Attempting to connect to MongoDB...');
      await nextClient.connect();
      await nextClient.db('admin').command({ ping: 1 });
      console.log('Pinged your deployment. You successfully connected to MongoDB!');
      return nextClient;
    } catch (error) {
      console.error('Failed to connect to MongoDB', error);
      await nextClient.close().catch((closeError) => {
        console.error('Failed to close MongoDB client after a connection error', closeError);
      });
      throw error;
    }
  })();
}

export function getClientPromise(): Promise<MongoClient> {
  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
  }

  if (!clientPromise) {
    if (process.env.NODE_ENV === 'development' && global._mongoClientPromise) {
      clientPromise = global._mongoClientPromise;
    } else {
      const nextPromise = createClientPromise();
      clientPromise = nextPromise;

      if (process.env.NODE_ENV === 'development') {
        global._mongoClientPromise = nextPromise;
      }

      nextPromise.catch(() => {
        if (clientPromise === nextPromise) clientPromise = undefined;
        if (global._mongoClientPromise === nextPromise) global._mongoClientPromise = undefined;
      });
    }
  }

  return clientPromise;
}
