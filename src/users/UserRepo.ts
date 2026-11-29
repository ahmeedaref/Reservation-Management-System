import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User, UserDocument } from "./schemas/user.schema";
import { PAGE_LIMIT } from '../common/constants/pagination.constant';
@Injectable()
export class UserRepo {
    constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) { }

    async create(Data: Partial<User>): Promise<UserDocument> {
        return this.userModel.create(Data)
    }

    async findById(id: string): Promise<UserDocument | null> {
        return this.userModel.findById(id);
    }

    async findByEmail(email: string): Promise<UserDocument | null> {
        return this.userModel.findOne({ email });
    }

    async findAllPaginated(page: number) {
        const skip = (page - 1) * PAGE_LIMIT;

        const [data, total] = await Promise.all([
            this.userModel
                .find()
                .select('-password -refreshTokenHash')
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(PAGE_LIMIT)
                .exec(),

            this.userModel.countDocuments().exec(),
        ]);

        return {
            data,
            total,
            page,
            limit: PAGE_LIMIT,
            totalPages: Math.ceil(total / PAGE_LIMIT),
        };
    }

    async updateUser(id: string, data: Partial<User>): Promise<UserDocument | null> {
        return this.userModel.findByIdAndUpdate(id, { $set: data },
            { new: true, runValidators: true })
    }

    async updateUserStatus(id: string, isActive: boolean) {
        return this.userModel.findByIdAndUpdate(id, { $set: { isActive } },
            { new: true, runvalidation: true })
    }

}