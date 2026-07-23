import Memory from "../models/memory.model.js";


// Create memory after cloning
export const createMemory = async (req, res) => {
    try {

        const {
            repository,
            repoSummary
        } = req.body;

        const exists = await Memory.findOne({
            repository,
            user: req.user._id
        });

        if (exists) {
            return res.json({
                success: true,
                memory: exists
            });
        }

        const memory = await Memory.create({
            user: req.user._id,
            repository,
            repoSummary,
            memorySummary: "",
            messages: []
        });

        res.status(201).json({
            success: true,
            memory
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }
};



// Load memory for a repository
export const getMemory = async (req, res) => {

    try {

        const memory = await Memory.findOne({
            repository: req.params.repoId,
            user: req.user._id
        });

        if (!memory) {

            return res.json({
                success: true,
                repoSummary: "",
                memorySummary: "",
                messages: []
            });

        }

        res.json({
            success: true,
            repoSummary: memory.repoSummary,
            memorySummary: memory.memorySummary,
            messages: memory.messages
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};



// Save conversation
export const saveConversation = async (req, res) => {
  try {
    const {
      repository,
      question,
      answer,
      memorySummary
    } = req.body;

    const memory = await Memory.findOne({
      repository,
      user: req.user._id,
    });

    if (!memory) {
      return res.status(404).json({
        success: false,
        message: "Memory not found",
      });
    }

    memory.messages.push({
      role: "user",
      content: question,
    });

    memory.messages.push({
      role: "assistant",
      content: answer,
    });

    memory.memorySummary = memorySummary;

    // Keep only the latest 10 messages
    if (memory.messages.length > 10) {
      memory.messages = memory.messages.slice(-10);
    }

    await memory.save();

    res.json({
      success: true,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};







