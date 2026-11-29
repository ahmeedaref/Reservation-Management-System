import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";
import { ResourceType } from "../../common/Enums/resource.enum";
export type ResourceDocument = Resource & Document;
@Schema({ timestamps: true })
export class Resource {
    @Prop({ required: true, trim: true, unique: true })
    name: string
    @Prop({ required: true, trim: true })
    description: string
    @Prop({ required: true, enum: ResourceType })
    type: ResourceType
    @Prop({
        required: true,
        min: 1,
        validate: {
            validator: (value: number) => Number.isInteger(value),
            message: 'Capacity must be a positive integer',
        },
    })
    capacity: number;
    @Prop({ default: true })
    isAvailable: boolean;

    @Prop({ type: String, default: null, select: false })
    lockToken: string | null;

    @Prop({ type: Date, default: null, select: false })
    lockExpiresAt: Date | null;
}


export const ResourceSchema = SchemaFactory.createForClass(Resource)
ResourceSchema.index({ type: 1, isAvailable: 1 });