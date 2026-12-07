module Api
  class FiltersController < ApplicationController
    def show
      render json: { countries: Employee.distinct.order(:country).pluck(:country),
                     departments: Employee.distinct.order(:department).pluck(:department),
                     job_titles: Employee.distinct.order(:job_title).pluck(:job_title) }
    end
  end
end
