
import Timer from "./models/Timer.js";
import shopify from "./shopify.js";

// Create a new timer
export const createTimer = async (req, res) => {
  try {
    const session = res.locals.shopify.session;
    const { title, startDate, endDate, settings, productId } = req.body;

    const timer = new Timer({
      shopDomain: session.shop,
      title,
      startDate,
      endDate,
      settings,
      productId,
    });

    await timer.save();
    res.status(201).json(timer);
  } catch (error) {
    console.error("Error creating timer:", error);
    res.status(500).json({ error: "Failed to create timer" });
  }
};

// Get all timers for the shop (Admin)
export const getTimers = async (req, res) => {
  try {
    const session = res.locals.shopify.session;
    const timers = await Timer.find({ shopDomain: session.shop }).sort({ createdAt: -1 });
    res.status(200).json(timers);
  } catch (error) {
    console.error("Error fetching timers:", error);
    res.status(500).json({ error: "Failed to fetch timers" });
  }
};

// Get a single timer by ID (Admin)
export const getTimerById = async (req, res) => {
  try {
    const { id } = req.params;
    const session = res.locals.shopify.session;
    
    const timer = await Timer.findOne({ _id: id, shopDomain: session.shop });
    if (!timer) {
      return res.status(404).json({ error: "Timer not found" });
    }
    
    res.status(200).json(timer);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch timer" });
  }
};

// Update a timer
export const updateTimer = async (req, res) => {
  try {
    const { id } = req.params;
    const session = res.locals.shopify.session;
    const updates = req.body;

    const timer = await Timer.findOneAndUpdate(
      { _id: id, shopDomain: session.shop },
      updates,
      { new: true }
    );

    if (!timer) {
      return res.status(404).json({ error: "Timer not found" });
    }

    res.status(200).json(timer);
  } catch (error) {
    res.status(500).json({ error: "Failed to update timer" });
  }
};

// Delete a timer
export const deleteTimer = async (req, res) => {
  try {
    const { id } = req.params;
    const session = res.locals.shopify.session;

    const timer = await Timer.findOneAndDelete({ _id: id, shopDomain: session.shop });

    if (!timer) {
      return res.status(404).json({ error: "Timer not found" });
    }

    res.status(200).json({ message: "Timer deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete timer" });
  }
};

// Public API for Storefront (Widget)
export const getActiveTimerForShop = async (req, res) => {
  try {
    // Ideally this would verify the request came from the storefront (e.g. via HMAC or session)
    // For simplicity in this MVP, we pass the shop domain in the query string or header.
    // NOTE: This route should NOT use 'shopify.validateAuthenticatedSession()' middleware
    
    const { shop, productId } = req.query;

    if (!shop) {
      return res.status(400).json({ error: "Shop domain required" });
    }

    const now = new Date();

    // specific product timer or global timer?
    // Let's find a timer that is active, started, not ended.
    // If productId is provided, look for specific one, else global (productId: null)
    
    let query = {
      shopDomain: shop,
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    };

    if (productId) {
        // Try finding a specific one, or fall back to global? 
        // For now, let's just find *any* matching timer. Priority could be added later.
        query.$or = [
            { productId: productId },
            { productId: null } // Global
        ];
    } else {
        query.productId = null;
    }

    const timer = await Timer.findOne(query).sort({ productId: -1 }); // Prefer specific product timer (if productId is not null, it sorts higher maybe? No, string sort.)
    // Better sort: giving priority to non-null productId if both exist.
    // Actually, let's just return the first one found for now.
    
    res.json(timer || null);
  } catch (error) {
    console.error("Error fetching public timer:", error);
    res.status(500).json({ error: "Failed to fetch timer" });
  }
};
