const GoogleCard = require("../models/googleCardModel");
const CustomError = require("../config/CustomError");
const { v4: uuidv4 } = require("uuid");
const { Op, fn, col, literal } = require("sequelize");

// create new card
const createNewCard = async (req, res, next) => {
  try {
    const {
      serial,
      branch,
      company,
      phone,
      nfc_url,
      map_url,
      employee,
      count1,
      price,
      paymentType,
      createdDate,
    } = req.body;

    // check required fields
    if (!serial || !branch || !company || !employee) {
      return res.status(400).json({ msg: "Required fields are missing!" });
    }

    // check if card exists
    const cardExist = await GoogleCard.findOne({
      where: { serial, branch },
    });

    if (cardExist) {
      return res.status(400).json({ msg: "This card already exists" });
    }

    // create new googleCard
    const newCard = await GoogleCard.create(
      {
        serial,
        branch,
        company,
        phone,
        nfc_url: nfc_url || "",
        map_url: map_url || "",
        employee,
        count1: count1 || 1,
        price: price || 0,
        paymentType,
        uuid: uuidv4(),
        createdDate,
      },
      { returning: true },
    );

    if (newCard) {
      return res.status(201).json({ card: newCard.dataValues });
    } else {
      return next(new CustomError("Something went wrong!", 400));
    }
  } catch (error) {
    if (req.file) deleteUploadImage(cardImagePath);
    return next(new CustomError(error.message, 400));
  }
};
// update card
const updateCard = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return next(new CustomError("please select card id", 400));
    }
    // find card
    const card = await GoogleCard.findOne({ where: { id } });
    if (card) {
      await GoogleCard.update(req.body, {
        where: { id },
      });

      const updatedCard = await GoogleCard.findOne({ where: { id } });

      return res.status(200).json({ card: updatedCard });
    } else {
      return next(new CustomError("This card does not exist", 400));
    }
  } catch (error) {
    return next(new CustomError(error.message, 400));
  }
};
//delete one card
const deleteOneCard = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return next(new CustomError("please select card id", 400));
    }
    // find card
    const card = await GoogleCard.findOne({ where: { id } });

    if (!card) {
      return next(new CustomError(`This ${id} does not exist`, 400));
    }

    // delete card
    const deleted = await GoogleCard.destroy({ where: { id } });

    if (deleted) {
      return res.status(200).json({ id });
    } else {
      return next(new CustomError("Delete failed", 400));
    }
  } catch (error) {
    return next(new CustomError(error.message, 400));
  }
};

// get card by serial
const fetchCard = async (req, res, next) => {
  try {
    const { id } = req.query;
    if (!id) return next(new CustomError("Please select card id", 400));

    const card = await GoogleCard.findOne({ where: { id } });
    if (!card) return res.status(404).json({ msg: "Card not found" });

    return res.status(200).json({ card });
  } catch (error) {
    return next(new CustomError(error.message, 400));
  }
};
// get all cards by date range
const fetchCards = async (req, res, next) => {
  try {
    const { startDate, endDate, paymentType, employee } = req.query;

    // check period
    // if (!startDate || !endDate) {
    //   return res.status(400).json({ msg: "Please select period dates" });
    // }

    let whereCondition = {};

    // filter by date
    if (startDate && endDate) {
      whereCondition.createdDate = {
        [Op.between]: [startDate, endDate],
      };
    }

    // filter by payment type
    if (paymentType) {
      whereCondition.paymentType = paymentType;
    }

    // filter by employee
    if (employee) {
      whereCondition.employee = employee;
    }

    const cards = await GoogleCard.findAll({
      where: whereCondition,
    });

    if (!cards || cards.length === 0) {
      return next(new CustomError("No Data Found within this period", 400));
    }

    const stats = await GoogleCard.findOne({
      where: whereCondition,
      attributes: [
        [fn("COALESCE", fn("SUM", col("count1")), 0), "totalCount"],
        [fn("COALESCE", fn("SUM", col("price")), 0), "totalAmount"],
      ],
      raw: true,
    });

    return res.status(200).json({
      cards,
      totalCount: Number(stats.totalCount),
      totalAmount: Number(stats.totalAmount),
    });
  } catch (error) {
    return next(new CustomError(error.message, 400));
  }
};

//get branch serial
const fetchBranchSerial = async (req, res, next) => {
  try {
    const { branch } = req.query;
    let startSerial = branch === "infoTech" ? "G" : "GD";
    if (!branch) {
      return next(new CustomError("Please select branch", 400));
    }
    const lastCard = await GoogleCard.findOne({
      where: { branch },
      order: [["createdAt", "DESC"]], // DESC
    });

    if (!lastCard) {
      return res.status(200).json({
        serial:
          branch === "infoTech" ? `${startSerial}-1` : `${startSerial}-10000`,
      });
    } else {
      const serialNumber = parseInt(lastCard.serial.split("-")[1]);
      const newSerial = `${startSerial}-${serialNumber + 1}`;
      return res.status(200).json({ serial: newSerial });
    }
  } catch (error) {
    return next(new CustomError(error.message, 400));
  }
};

module.exports = {
  createNewCard,
  fetchCard,
  fetchCards,
  updateCard,
  deleteOneCard,
  fetchBranchSerial,
};
