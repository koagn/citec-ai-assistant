const express = require("express");
const { createDocument, listDocuments } = require("../controllers/knowledgeController");

const router = express.Router();

router.post("/", createDocument);
router.get("/", listDocuments);

module.exports = router;
