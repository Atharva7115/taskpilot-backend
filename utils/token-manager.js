import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export const createToken = ( id ,email ,expiresIn) => {
    const payload = { id , email} ;
    const token = jwt.sign(payload, process.env.JWT_SECRET,  {expiresIn }) ;
    return token ;
}


 export const protect = async (req, res, next) => {
  
    const token = req.signedCookies.AuthToken; 
  if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};