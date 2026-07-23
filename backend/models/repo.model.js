import mongoose from "mongoose";

const repoSchema = new mongoose.Schema(
{
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },

    name:{
        type:String,
        required:true
    },

    url:{
        type:String,
        required:true
    },


    totalLines:Number,

    documentsLoaded:Number,

    chunksCreated:Number,

    graphBuilt:{
        type:Boolean,
        default:false
    },

    lastOpened:{
        type:Date,
        default:Date.now
    }

},
{
    timestamps:true
});

export default mongoose.model("Repository",repoSchema);