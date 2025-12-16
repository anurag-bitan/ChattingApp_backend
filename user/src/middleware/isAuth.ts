import type { NextFunction , Request, Response} from "express";
import type { IUser } from "../model/User.js";
import type { JwtPayload } from "jsonwebtoken";
import jwt from "jsonwebtoken";

export interface AuthenticatedRequest extends Request {
    user?: IUser | null;
}

export const isAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({ message: "Please Login - No auth header token provided"});
            return;
        }

    const token = authHeader.split(" ")[1];
    if (!token) {
        res.status(401).json({ message: "Please Log in. Invalid token format" });
        return; 
    }

    const decodedValue = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;

        if(!decodedValue || !decodedValue.user){
            res.status(401).json({ message: "Authentication failed... Try to reaload the page.. INVALID TOKEN" });
            return;
        }
        req.user = decodedValue.user;
        next();
        } catch (error: any) {
            res.status(401).json({ message: "Please Login \"jwt error\"" });
        }
    }; 