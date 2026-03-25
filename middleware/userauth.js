import jwt from "jsonwebtoken";

export const isLoggedIn = (req, res, next) => {

    

    try {

        const token = req.cookies.token 

    if (!token) {
        return res.satus(401).json({
            success: false,
            message : "login required"
        })
    }

    const decoded = jwt.verify(token , process.env.JWT_SECRET);

    req.user = decoded;
    next();
        
    } catch (error) {
        return res.status(401).json({
            success: false,
            message : "Invalid token"
        })
    }


}