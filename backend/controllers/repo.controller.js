import Repository from "../models/repo.model.js";
import Memory from "../models/memory.model.js";
import axios from "axios";

// Save new repository
export const createRepo = async (req, res) => {
    console.log("Create Repo API hit");
    console.log(req.body);
    
  try {
    const {
      repoName,
      repoUrl,
      totalLines,
      documentsLoaded,
      chunksCreated,
    } = req.body;

    // only one active repo
    await Repository.updateMany(
      { user: req.user._id },
      {
        active: false,
      }
    );

    const repo = await Repository.create({
      user: req.user._id,
      name: repoName,
      url: repoUrl,
      totalLines,
      documentsLoaded,
      chunksCreated,
      active: true,
    });

    res.status(201).json(repo);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};


// Get all repositories
export const getRepositories = async (req, res) => {
  try {
    const repos = await Repository.find({
      user: req.user._id,
    }).sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      repositories: repos,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};


// Get active repository
 export const getActiveRepo = async (req, res) => {
  try {
    const repo = await Repository.findOne({
      user: req.user._id,
    }).sort({ lastOpened: -1 });

    res.json({
      success: true,
      repo,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


// Change active repository
export const setActiveRepo = async (req, res) => {
  try {
    const { repoId } = req.params;

    const repo = await Repository.findOneAndUpdate(
      {
        _id: repoId,
        user: req.user._id,
      },
      {
        lastOpened: new Date(),
      },
      {
        new: true,
      }
    );

    res.json({
      success: true,
      repo,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const deleteRepository = async (req, res) => {
  try {
    console.log("repo controller for delete clicked");
    const { repoId } = req.params;

    const repo = await Repository.findOne({
      _id: repoId,
      user: req.user._id,
    });

    if (!repo) {
      return res.status(404).json({
        success: false,
        message: "Repository not found",
      });
    }

    
    await Memory.deleteOne({
      repository: repo._id,
      user: req.user._id,
    });

    

    // delete repo document
    await Repository.findByIdAndDelete(repoId);

    console.log(repo.name);

    console.log(process.env.AI_API);

    // notify FastAPI
    await axios.post(`${process.env.AI_API}/delete-repo`, {
      
        repo_name: repo.name,
      
    });

    res.json({
      success: true,
      message: "Repository deleted successfully",
    });
  } catch (err) {
      console.error("DELETE REPO ERROR:");
    console.error(err);
    console.error(err.response?.data);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};