import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Resource, ResourceDocument } from "./schemas/resource.schema";
import { FilterResourceDto } from "./DTOs/filterResource.dto";
import { PAGE_LIMIT } from '../common/constants/pagination.constant';
import { Types } from 'mongoose';

@Injectable()
export class ResourceRepo {
    constructor(@InjectModel(Resource.name)
    private readonly resourceModel: Model<ResourceDocument>) { }

    async create(data: Partial<Resource>): Promise<ResourceDocument> {
        return this.resourceModel.create(data);
    }
    async findByName(name: string): Promise<ResourceDocument | null> {
        return this.resourceModel.findOne({ name });
    }

    async AllResources(): Promise<ResourceDocument[]> {
        return this.resourceModel.find();
    }

    async findResourceById(id: string): Promise<ResourceDocument | null> {
        return this.resourceModel.findById(id);
    }
    async findAvailableReource(): Promise<ResourceDocument[] | null> {
        return this.resourceModel.find({ isAvailable: true });
    }

    async filterResources(data: FilterResourceDto, page: number) {
        const skip = (page - 1) * PAGE_LIMIT;

        const filter: any = {};

        if (data.type) {
            filter.type = data.type;
        }

        if (data.minCapacity !== undefined) {
            filter.capacity = { $gte: data.minCapacity };
        }

        const [resources, total] = await Promise.all([
            this.resourceModel
                .find(filter)
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(PAGE_LIMIT)
                .exec(),

            this.resourceModel.countDocuments(filter).exec(),
        ]);

        return {
            data: resources,
            total,
            page,
            limit: PAGE_LIMIT,
            totalPages: Math.ceil(total / PAGE_LIMIT),
        };
    }

    async deleteResource(id: string): Promise<ResourceDocument | null> {
        return this.resourceModel.findByIdAndDelete(id);
    }
    async updateResource(id: string, data: Partial<Resource>): Promise<ResourceDocument | null> {
        return this.resourceModel.findByIdAndUpdate(id, { $set: data }, {
            returnDocument: 'after',
            runValidators: true,
        });
    }
    async searchResources(search: string, page: number) {
        const skip = (page - 1) * PAGE_LIMIT;

        const filter = {
            $or: [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ],
        };

        const [data, total] = await Promise.all([
            this.resourceModel
                .find(filter)
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(PAGE_LIMIT)
                .exec(),

            this.resourceModel.countDocuments(filter).exec(),
        ]);

        return {
            data,
            total,
            page,
            limit: PAGE_LIMIT,
            totalPages: Math.ceil(total / PAGE_LIMIT),
        };
    }
    async findAllPaginated(page: number) {
        const skip = (page - 1) * PAGE_LIMIT;

        const [data, total] = await Promise.all([
            this.resourceModel
                .find()
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(PAGE_LIMIT)
                .exec(),

            this.resourceModel.countDocuments().exec(),
        ]);

        return {
            data,
            total,
            page,
            limit: PAGE_LIMIT,
            totalPages: Math.ceil(total / PAGE_LIMIT),
        };
    }

    async acquireLock(
        resourceId: string,
        lockToken: string,
        lockDurationMs: number = 60_000,
    ): Promise<boolean> {
        const now = new Date();

        const lockExpiresAt = new Date(
            now.getTime() + lockDurationMs,
        );

        const resource = await this.resourceModel.findOneAndUpdate(
            {
                _id: new Types.ObjectId(resourceId),
                $or: [
                    { lockToken: null },
                    { lockExpiresAt: { $lte: now } },
                ],
            },
            {
                $set: {
                    lockToken,
                    lockExpiresAt,
                },
            },
            {
                returnDocument: 'after',
            },
        ).exec();

        return !!resource;
    }

    async releaseLock(
        resourceId: string,
        lockToken: string,
    ): Promise<void> {
        await this.resourceModel.updateOne(
            {
                _id: new Types.ObjectId(resourceId),
                lockToken,
            },
            {
                $set: {
                    lockToken: null,
                    lockExpiresAt: null,
                },
            },
        ).exec();
    }


}