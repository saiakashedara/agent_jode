const express = require("express");

const {
  analyzeProfile,
  getProfile,
  listProfiles
} = require("../controllers/profileController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.post("/analyze/:username", asyncHandler(analyzeProfile));
router.get("/", asyncHandler(listProfiles));
router.get("/:username", asyncHandler(getProfile));

module.exports = router;
