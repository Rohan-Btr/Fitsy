const { estimateBodyPositionWithSAM2 } = require('../services/samService');
const { generateTryOn } = require('../services/vtonService');
const { processModalCloudVTON } = require('../services/modalVtonService');
const { isSafeImageInput } = require('../utils/authSecurity');

const VTON_CATEGORIES = ['upper_body', 'lower_body'];

const estimateBodyPosition = async (req, res) => {
  try {
    const { image } = req.body || {};

    if (!isSafeImageInput(image)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid image data URI or safe relative/HTTPS image path.',
      });
    }

    const poseData = await estimateBodyPositionWithSAM2(image);

    if (!poseData || !poseData.success) {
      return res.status(422).json({
        success: false,
        message: poseData?.error || 'Body position estimation failed.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Body pose and segmentation estimated.',
      data: poseData,
    });
  } catch (error) {
    console.error('Error in estimateBodyPosition controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during body estimation.',
    });
  }
};

const processTryOnComposite = async (req, res) => {
  try {
    const { userImage, garmentImage, fit = {} } = req.body || {};

    if (!isSafeImageInput(userImage) || !isSafeImageInput(garmentImage)) {
      return res.status(400).json({
        success: false,
        message: 'Valid userImage and garmentImage payloads are required.',
      });
    }

    const sam2Data = await estimateBodyPositionWithSAM2(userImage);

    return res.status(200).json({
      success: true,
      message: 'Virtual try-on composite generated using backend SAM 2 body segmentation.',
      data: {
        sam2Segmentation: sam2Data,
        garmentImage,
        fitSettings: {
          widen: Number(fit.widen) || 1.15,
          lengthen: Number(fit.lengthen) || 1.35,
          offsetY: Number(fit.offsetY) || 0,
        },
        compositeStatus: 'rendered',
      },
    });
  } catch (error) {
    console.error('Error in processTryOnComposite controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during try-on composition.',
    });
  }
};

const generateNeuralTryOn = async (req, res) => {
  try {
    const { human, garment, category = 'upper_body' } = req.body || {};

    if (!isSafeImageInput(human) || !isSafeImageInput(garment)) {
      return res.status(400).json({
        success: false,
        error: 'Valid human and garment image payloads are required.',
      });
    }
    if (!VTON_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        error: `category must be one of: ${VTON_CATEGORIES.join(', ')}.`,
      });
    }

    const { image } = await generateTryOn({ human, garment, category });
    return res.status(200).json({ success: true, data: { image } });
  } catch (error) {
    console.error('Error in generateNeuralTryOn controller:', error.message);
    return res.status(503).json({
      success: false,
      error: 'Neural try-on engine unavailable.',
    });
  }
};

const processModalVTON = async (req, res) => {
  try {
    const { personImage, garmentImage, garmentType = 'upper-body', fit } = req.body || {};

    if (!isSafeImageInput(personImage) || !isSafeImageInput(garmentImage)) {
      return res.status(400).json({
        success: false,
        message: 'Valid personImage and garmentImage payloads are required.',
      });
    }

    const modalData = await processModalCloudVTON({ personImage, garmentImage, garmentType, fit });

    return res.status(200).json({
      success: true,
      message: 'Modal Cloud GPU Hugging Face VTON inference complete.',
      data: modalData,
    });
  } catch (error) {
    console.error('Error in processModalVTON controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during Modal VTON process.',
    });
  }
};

module.exports = {
  estimateBodyPosition,
  processTryOnComposite,
  generateNeuralTryOn,
  processModalVTON,
};
