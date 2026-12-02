import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
    try {
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                error: "Authentication required"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = {
            id: decoded.id,
            githubId: decoded.githubId
        };

        next();

    } catch (error) {
        return res.status(401).json({
            error: "Invalid or expired authentication token"
        });
    }
}