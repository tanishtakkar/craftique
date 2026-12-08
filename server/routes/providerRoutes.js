import { Router } from "express";
import { verifyOptionalToken } from "../utils/tokenHelper.js";
import { INITIAL_PROVIDERS } from "../../src/data/mockData.js";

const router = Router();

function restrictProviderDirectory(req, res, next) {
  const { user, error } = verifyOptionalToken(req);
  if (error) {
    return res.status(error.status).json({
      success: false,
      error: error.message
    });
  }
  if (!user) {
    return next();
  }

  const role = (user.role || "").toLowerCase();
  if (role !== "homeowner") {
    return res.status(403).json({
      success: false,
      error: "Access denied. Builders and professionals cannot access the competitor provider directory."
    });
  }
  req.user = user;
  return next();
}

router.use(restrictProviderDirectory);

router.get("/", (req, res) => {
  const { category, search } = req.query;
  let results = [...INITIAL_PROVIDERS];

  if (category && category.toLowerCase() !== "all") {
    results = results.filter((p) => p.role.toLowerCase() === category.toLowerCase());
  }

  if (search && search.trim() !== "") {
    const term = search.toLowerCase().trim();
    results = results.filter((p) =>
      p.name.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      p.location.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
    );
  }

  res.json({
    success: true,
    count: results.length,
    data: results
  });
});

router.get("/:id", (req, res) => {
  const provider = INITIAL_PROVIDERS.find((p) => p.id === req.params.id);
  if (!provider) {
    return res.status(404).json({
      success: false,
      error: `Specialist with identifier "${req.params.id}" was not found.`
    });
  }

  res.json({
    success: true,
    data: provider
  });
});

export default router;
