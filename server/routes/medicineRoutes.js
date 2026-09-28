const express = require('express');
const router = express.Router();
const { searchMedicine } = require('../services/medicineService');

/**
 * GET /api/medicines/search?q=Neurobion%20Forte
 * 
 * Returns:
 * {
 *   "success": true,
 *   "source": "indian_medicine_api" | "openfda",
 *   "medicine": { ... }
 * }
 * 
 * If not found:
 * 404 { "success": false, "message": "Medicine not found" }
 */
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q || req.query.query || req.query.name || '';
    
    if (!query || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a search query parameter (e.g. ?q=Dolo%20650)'
      });
    }

    const result = await searchMedicine(query);

    if (result.success) {
      return res.json(result);
    } else {
      return res.status(404).json(result);
    }
  } catch (err) {
    console.error('[Medicine Route Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'Medicine not found'
    });
  }
});

module.exports = router;
