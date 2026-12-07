const Vehicle = require('../models/Vehicle');
const { searchRegex, pagination, str } = require('../utils/query');

const SORTABLE_FIELDS = ['createdAt', 'year', 'mileage', 'pricing.basePrice', 'views.total', 'title', 'brand'];

const vehicleController = {
    // Create new vehicle
    async createVehicle(req, res) {
        try {
            const vehicleData = req.body;
            
            // Convert checkbox "on" value to boolean
            if (vehicleData.history && vehicleData.history.serviceRecords === 'on') {
                vehicleData.history.serviceRecords = true;
            }
            
            // Add metadata
            vehicleData.metadata = {
                createdBy: req.user.id
            };

            // Create vehicle
            const vehicle = new Vehicle(vehicleData);
            
            // Validate the vehicle data
            const validationError = vehicle.validateSync();
            if (validationError) {
                console.error('Validation error:', validationError);
                return res.status(400).json({
                    success: false,
                    message: 'Validation error',
                    errors: Object.values(validationError.errors).map(err => ({
                        field: err.path,
                        message: err.message
                    }))
                });
            }

            await vehicle.save();

            res.status(201).json({
                success: true,
                message: 'Vehicle created successfully',
                vehicle
            });
        } catch (error) {
            console.error('Create vehicle error:', error);
            if (error.name === 'ValidationError') {
                return res.status(400).json({
                    success: false,
                    message: 'Validation error',
                    errors: Object.values(error.errors).map(err => ({
                        field: err.path,
                        message: err.message
                    }))
                });
            }
            res.status(500).json({
                success: false,
                message: 'Error creating vehicle'
            });
        }
    },

    // Get all vehicles with advanced filtering
    async getVehicles(req, res) {
        try {
            const {
                search,
                brand,
                model,
                year,
                category,
                condition,
                priceRange,
                availability,
                sort,
                page = 1,
                limit = 10
            } = req.query;

            // Build query
            let query = {};

            // Text search across multiple fields
            if (str(search)) {
                const re = searchRegex(search);
                query.$or = [
                    { title: re },
                    { brand: re },
                    { model: re },
                    { 'description.full': re }
                ];
            }

            // Apply filters (strings only)
            if (str(brand)) query.brand = brand;
            if (str(model)) query.model = model;
            if (str(year) && !isNaN(parseInt(year, 10))) query.year = parseInt(year, 10);
            if (str(category)) query.category = category;
            if (str(condition)) query.condition = condition;
            if (str(availability)) query['availability.status'] = availability;

            // Price range filter, e.g. "10000-50000" or "10000-"
            if (str(priceRange)) {
                const [min, max] = priceRange.split('-').map(v => parseInt(v, 10));
                const range = {};
                if (Number.isFinite(min)) range.$gte = min;
                if (Number.isFinite(max)) range.$lte = max;
                if (Object.keys(range).length) query['pricing.basePrice'] = range;
            }

            // Build sort options ("field:asc|desc", allow-listed fields only)
            let sortOptions = { createdAt: -1 };
            if (str(sort)) {
                const [field, order] = sort.split(':');
                if (SORTABLE_FIELDS.includes(field)) {
                    sortOptions = { [field]: order === 'desc' ? -1 : 1 };
                }
            }

            // Execute query with pagination
            const { page: pageNum, limit: limitNum, skip } = pagination({ page, limit }, { defaultLimit: 10, maxLimit: 100 });
            
            const [vehicles, total] = await Promise.all([
                Vehicle.find(query)
                    .sort(sortOptions)
                    .skip(skip)
                    .limit(limitNum)
                    .populate('metadata.createdBy', 'name')
                    .populate('location.dealership'),
                Vehicle.countDocuments(query)
            ]);

            res.json({
                success: true,
                vehicles,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    pages: Math.ceil(total / limitNum)
                }
            });
        } catch (error) {
            console.error('Get vehicles error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching vehicles'
            });
        }
    },

    // Get single vehicle by ID
    async getVehicle(req, res) {
        try {
            // Atomically increment the view counter (no full-document save)
            const vehicle = await Vehicle.findByIdAndUpdate(
                req.params.id,
                { $inc: { 'views.total': 1 } },
                { new: true }
            )
                .populate('metadata.createdBy', 'name')
                .populate('location.dealership');

            if (!vehicle) {
                return res.status(404).json({
                    success: false,
                    message: 'Vehicle not found'
                });
            }

            res.json({
                success: true,
                vehicle
            });
        } catch (error) {
            console.error('Get vehicle error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching vehicle'
            });
        }
    },

    // Update vehicle
    async updateVehicle(req, res) {
        try {
            const updates = { ...req.body };

            // Server-controlled fields: never replace the creator or counters.
            delete updates._id;
            delete updates.metadata;
            delete updates.views;
            delete updates.createdAt;
            delete updates.updatedAt;
            updates['metadata.lastUpdatedBy'] = req.user.id;

            const vehicle = await Vehicle.findByIdAndUpdate(
                req.params.id,
                updates,
                { new: true, runValidators: true }
            );

            if (!vehicle) {
                return res.status(404).json({
                    success: false,
                    message: 'Vehicle not found'
                });
            }

            res.json({
                success: true,
                message: 'Vehicle updated successfully',
                vehicle
            });
        } catch (error) {
            console.error('Update vehicle error:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating vehicle'
            });
        }
    },

    // Delete vehicle
    async deleteVehicle(req, res) {
        try {
            const vehicle = await Vehicle.findById(req.params.id);

            if (!vehicle) {
                return res.status(404).json({
                    success: false,
                    message: 'Vehicle not found'
                });
            }

            await vehicle.deleteOne();

            res.json({
                success: true,
                message: 'Vehicle deleted successfully'
            });
        } catch (error) {
            console.error('Delete vehicle error:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting vehicle'
            });
        }
    }
};

module.exports = vehicleController; 