import mongoose , {Document, Schema, Types}from "mongoose";

export interface IMessage extends Document {
    chatId : Types.ObjectId;
    sender : string;
    text : string;
    image? : {
        url : string;
        publicId : string;
    };  
    messageType : "text" | "image";
    seen : boolean;
    seetAt? : Date;
    createdAt : Date;
    updatedAt : Date;
}

const MessageSchema = new Schema<IMessage>({
    chatId :{
        type : Schema.Types.ObjectId,     
        ref : "Chat",
        required : true, 
    },
    sender : {
        type : String,
        required : true,
    },
    text : {
        type : String,
    },
    image : {
        url : {
            type : String,
        },
        publicId : {
            type : String,
        },
    },
    messageType : {
        type : String,
        enum : ["text" , "image"],
        default : "text",
    },
    seen : {
        type : Boolean,
        default : false,
    },
    seetAt : {
        type : Date,
        default : null,
    },
},
{
    timestamps : true,
}
);


export const Messages = mongoose.model<IMessage>("Messages" , MessageSchema);