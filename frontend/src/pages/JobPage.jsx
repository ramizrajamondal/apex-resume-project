import axios from 'axios'
import React, { useContext, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { UserContext } from "../contex/userContex"

const JobPage = () => {
  const [jobs, setJobs] = useState([]);
  const { usertoken, backendurl } = useContext(UserContext);
  const getDemandStyle = (demand) => {
    if (demand === "Very High") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }

    if (demand === "High") {
      return "bg-blue-50 text-blue-700 border-blue-200";
    }

    return "bg-yellow-50 text-yellow-700 border-yellow-200";
  };

  const getGrowthWidth = (growth) => {
    if (growth === "Very High") return "w-full";
    if (growth === "High") return "w-4/5";
    return "w-3/5";
  };
  const getTrandingJobs = async () => {
    try {
      const response = await axios.get(backendurl + '/api/v1/tranding-jobs', {
        headers: {
          authtoken: usertoken
        }
      });
      if (response.data.success) {
        const trandingJobs = response.data.jobs;
        setJobs(trandingJobs);
        toast.success(response.data.message);
      }

    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };
  useEffect(() => {
    getTrandingJobs();
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {jobs.map((item, index) => (
        <div
          key={index}
          className="group relative overflow-hidden rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl"
        >
          {/* Glow */}
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-100 opacity-50 blur-3xl" />

          {/* Header */}
          <div className="relative flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-sm font-bold text-white">
              {String(index + 1).padStart(2, "0")}
            </div>

            <div>
              <h2 className="text-xl font-bold leading-tight text-gray-900">
                {item.title}
              </h2>

              {/* Demand */}
              <span
                className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getDemandStyle(
                  item.marketDemand
                )}`}
              >
                ● {item.marketDemand} Demand
              </span>
            </div>
          </div>

          {/* Opportunities */}
          <div className="relative mt-7">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">
              Market Opportunities
            </p>

            <p className="text-sm leading-6 text-gray-600">
              {item.opportunities}
            </p>
          </div>

          {/* Stats */}
          <div className="relative mt-7 grid gap-4 sm:grid-cols-2">
            {/* Salary */}
            <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Salary Range
              </p>

              <p className="mt-2 text-lg font-bold text-indigo-700">
                {item.salary}
              </p>
            </div>

            {/* Growth */}
            <div className="rounded-2xl bg-gray-50 p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Future Growth
                </p>

                <span className="text-sm font-bold text-gray-800">
                  {item.futureGrowth}
                </span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
                <div
                  className={`h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 ${getGrowthWidth(
                    item.futureGrowth
                  )}`}
                />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default JobPage
