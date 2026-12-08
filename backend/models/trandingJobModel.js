import mongoose from "mongoose";

const trandingJobsSchema = new mongoose.Schema({
    market: {
        type: String,
        default: 'India',
    },
    jobs: {
        type: [
            {
                title: {
                    type: String,
                },
                marketDemand: {
                    type: String,
                    required: true
                },
                opportunities: {
                    type: String,
                    required: true
                },
                salary: {
                    type: String,
                    required: true
                },
                futureGrowth: {
                    type: String,
                    required: true
                }
            }
        ],
        required: true
    },
    validity: {
        type: Date,
        required: true
    }
})


const trandingJobsModel = mongoose.model('trandingJob', trandingJobsSchema);
export default trandingJobsModel;