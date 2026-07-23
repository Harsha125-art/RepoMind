import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
{
    name:{
        type:String,
        required:true
    },

    email:{
        type:String,
        required:true,
        unique:true
    },

    password:{
        type:String,
        required:true
    },

    repositories:[
        {
            name:String,
            url:String,
            clonedAt:{
                type:Date,
                default:Date.now
            }
        }
    ],

    bookmarks:[
        {
            question:String,
            answer:String,
            createdAt:{
                type:Date,
                default:Date.now
            }
        }
    ],

    recentChats:[
        {
            question:String,
            answer:String,
            sources:[String],
            createdAt:{
                type:Date,
                default:Date.now
            }
        }
    ]
},
{
    timestamps:true
}
);

export default mongoose.model("User",userSchema);