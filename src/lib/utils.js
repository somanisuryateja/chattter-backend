import jwt from "jsonwebtoken";

export const generateToken = (userId, res) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: "7d",
    });

    res.cookie("jwt", token, {
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in MS
        httpOnly: true, // prevent XSS attacks cross-site scripting attacks
        // sameSite: "Lax", // Remove SameSite explicit to let browser default (Lax). Sometimes explicit Lax causes issues on mixed proxies
        secure: false, // Ensure false for HTTP
    });

    return token;
};
