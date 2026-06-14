import Hotel from "../models/Hotel.js";
import User from "../models/User.js";

export const registerHotel = async (req, res) => {
    try {
        // Ensure user authentication
        if (!req.user || !req.user._id) {
            return res.json({ success: false, message: "User authentication failed" });
        }
        
        const { name, address, contact, city } = req.body;
        const owner = req.user._id;

        // Register or update the hotel automatically
        const hotel = await Hotel.findOneAndUpdate(
            { owner },
            { name, address, contact, city, owner },
            { upsert: true, new: true }
        );

        // Update user role
        await User.findByIdAndUpdate(owner, { role: "hotelOwner" });

        res.json({ success: true, message: hotel ? "Hotel Registered Successfully" : "Hotel Updated Successfully" });

    } catch (error) {
        console.error("Error in registerHotel:", error.message);
        res.json({ success: false, message: error.message });
    }
};