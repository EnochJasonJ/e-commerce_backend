const getPaginationParams = (page = 1, limit = 10) => {
    page = Number(page);
    limit = Number(limit)
    if(isNaN(page) || page < 1) page = 1;
    if(isNaN(limit) || limit < 1) limit = 10;
    if(limit > 100) limit = 100;
    const skip = (page - 1) * limit;
    return {skip, take: limit, page: page, limit: limit};
}

const paginate = async (model,payload,args={}) => {
    const {skip, take, page,limit} = getPaginationParams(payload.page, payload.limit);
    const [data,total] = await Promise.all([
        model.findMany({
            skip, take, ...args
        }),
        model.count({where: args.where})
    ]);
    const totalPages = Math.ceil(total/limit);
    return {
        data,
        pagination: {
            page,
            limit,
            total,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
            nextPage: page < totalPages ? page + 1 : null,
            previousPage: page > 1 ? page - 1 : null,
            count: data.length
        }
    }
}

module.exports = {getPaginationParams,paginate}