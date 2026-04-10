const PublicProfile = require('../models/PublicProfile');

const populatePostUser = async (post, currentUserId) => {
    const pub = await PublicProfile.findOne({ userId: post.userId });
    return {
        ...post._doc,
        user: { 
            name: pub ? pub.name : "Unknown",
            avatar: pub ? pub.photo : "https://via.placeholder.com/150"
        },
        isLiked: (post.likes || []).includes(currentUserId)
    };
};

module.exports = populatePostUser;