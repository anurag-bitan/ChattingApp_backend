import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

interface IUser extends Document {
    _id: string;
    name: string;
    email: string;
}

export interface AuthenticatedRequest extends Request {
    user?: IUser;
}

export const isAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {

    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({ message: "Unauthorized: No token provided" });
            return;
        }
        const token = authHeader.split(" ")[1];
            if (!token) {
                res.status(401).json({ message: "Please Log in. Invalid token format" });
                return; 
            }
            
            const decodedValue = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
        
                if(!decodedValue || !decodedValue.user){
                    res.status(401).json({ message: "Authentication failed..... INVALID TOKEN" });
                    return;
                }
                req.user = decodedValue.user;
                next();
    } catch (error) {
        res.status(401).json({ message: "Please Login jwt error" });
    }

}

export default isAuth;