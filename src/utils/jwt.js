import jwt from 'jsonwebtoken';
import 'dotenv/config';

const JWT_SECRET = process.env.JWT_SECRET || 'all you need to know anout apis';
const JWT_EXPIRES_IN = '1d';

export const jwttoken = {
  sign: payload => {
    try {
      return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    } catch (e) {
      logger.error('Failed to authenticate token');
      throw new Error('Failed to authenticate token ');
    }
  },
  verify: token => {
    try {
      return jwt.verify(payload, JWT_SECRET);
    } catch (e) {
      logger.error('Failed to authenticate token : ', e);
      throw new Error('Failed to authenticate token ');
    }
  },
};
