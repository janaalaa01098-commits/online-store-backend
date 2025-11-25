const express = require("express");
const router = express.Router();
const controller = require("../controllers/countriesCitiesController");
const { authenticateJWT, authorizeAdmin } = require("../middleware/authMiddleware");

// Admin APIs
router.post("/", authenticateJWT, authorizeAdmin, controller.createCountryOrCity);
router.put("/:id", authenticateJWT, authorizeAdmin, controller.updateCountryOrCity);
router.delete("/:id", authenticateJWT, authorizeAdmin, controller.deleteCountryOrCity);

// Public APIs
router.get("/", controller.getAll);
router.get("/countries", controller.getCountries);
router.get("/cities", controller.getCities);      
router.get("/cities/:countryId", controller.getCitiesByCountry);
router.get("/:id", controller.getCountryOrCityById);

module.exports = router;
