import { connect, disconnect } from "mongoose";

  const connectDB = async () => {
    try {
        await connect(process.env.MONGODB_URL) ;
           
       
        console.log('MongoDB connected successfully');
    } catch (error) {
       throw new Error('MongoDB connection failed: ' + error.message);
        
    }
}

 const disconnectDB = async () => {
    try {
        await disconnect();
        console.log('MongoDB disconnected successfully');
    } catch (error) {
        throw new Error('MongoDB disconnection failed: ' + error.message);
    }
}


export {connectDB ,disconnectDB} ;
