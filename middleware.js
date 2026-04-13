import jwt from "jsonwebtoken";
const userMiddleware = (req,res,next)=>{
    const authHeader = req.headers.authorization;
    if(!authHeader){
        return res.status(400).send("token is required")
    }
    const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;
    
    try {
        const decodedToken = jwt.verify(token, "secretKey");
        if (!decodedToken) {
            return res.status(400).send("token is invalid");
        }
        req.user = decodedToken; // Optionally attach user to request
        next();
    } catch (err) {
        return res.status(401).send({
            message: "Invalid or expired token",
            error: err.message
        });
    }
}

export default userMiddleware