import Identity from "../models/Identity.model.js";
import { getActiveChallengeCount } from "../services/crypto.service.js";

export const getStats = async (req, res) => {
  try {
    const totalIdentities = await Identity.countDocuments();

    const authStats = await Identity.aggregate([
      { $group: { _id: null, totalAuths: { $sum: "$authCount" } } },
    ]);
    const totalAuthentications = authStats.length > 0 ? authStats[0].totalAuths : 0;

    const activeChallenges = getActiveChallengeCount();

    res.status(200).json({
      success: true,
      stats: {
        totalIdentities,
        totalAuthentications,
        activeChallenges,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
