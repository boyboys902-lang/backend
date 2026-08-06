const MetaPixel = require("../models/metaPixel.model");
const ApiResponse = require("../utils/ApiResponse");
const ApiError = require("../utils/ApiError");

const getMetaPixel = async (req, res, next) => {
  try {
    let pixel = await MetaPixel.findOne({});
    if (!pixel) {
      pixel = await MetaPixel.create({ pixelCode: "" });
    }

    res.status(200).json(
      new ApiResponse(200, "Meta Pixel fetched", pixel)
    );
  } catch (err) {
    next(err);
  }
};

const saveMetaPixel = async (req, res, next) => {
  try {
    const { pixelCode } = req.body;

    const updatedPixel = await MetaPixel.findOneAndUpdate(
      {},
      { pixelCode: pixelCode || "" },
      { upsert: true, new: true }
    );

    return res.status(200).json(
      new ApiResponse(200, "Meta Pixel saved successfully", updatedPixel)
    );
  } catch (err) {
    next(err);
  }
};

module.exports = { getMetaPixel, saveMetaPixel };
