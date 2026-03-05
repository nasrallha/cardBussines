const {
  createUploadFolder,
  uploadOneImage,
  deleteUploadImage,
} = require("../middleware/helperMiddleware");
const PersonalCard = require("../models/personalCardModel");
const path = require("path");
const multer = require("multer");
const CustomError = require("../config/CustomError");
const { v4: uuidv4 } = require("uuid");
const { Op, fn, col, literal } = require("sequelize");

const cardDestination = path.join(path.dirname(__dirname), "./uploads/cards");

// create new card
const createNewCard = (req, res, next) => {
  let cardImagePath = "";
  try {
    createUploadFolder(cardDestination);
    const uploadCardImage = uploadOneImage(cardDestination, "cardImage");

    uploadCardImage(req, res, async (err) => {
      const {
        serial,
        branch,
        name,
        ar_name,
        company,
        ar_company,
        job,
        ar_job,
        phone1,
        phone2,
        phone3,
        description,
        ar_description,
        website_url,
        tiktok_url,
        instagram_url,
        snapChat_url,
        catalog_url,
        map_url,
        email,
        employee,
        count1,
        price,
        paymentType,
        createdDate,
      } = req.body;

      if (err instanceof multer.MulterError) {
        return res.status(400).json({ msg: err.message });
      } else if (err) {
        return res.status(400).json({ msg: err.message });
      }

      let cardImage = "";
      if (req.file) {
        cardImage = `${process.env.URL}/media/cards/${req.file.filename}`;
        cardImagePath = `${cardDestination}/${req.file.filename}`;
      }

      // check required fields
      if (
        (!serial ||
          !branch ||
          !name ||
          !ar_name ||
          !company ||
          !ar_company ||
          !job ||
          !ar_job ||
          !phone1 ||
          !description ||
          !ar_description ||
          !employee,
          !count1,
          !price)
      ) {
        if (req.file) deleteUploadImage(cardImagePath);
        return res.status(400).json({ msg: "Required fields are missing!" });
      }

      // check if card exists
      const cardExist = await PersonalCard.findOne({
        where: { serial, branch },
      });

      if (cardExist) {
        if (req.file) deleteUploadImage(cardImagePath);
        return res.status(400).json({ msg: "This card already exists" });
      }

      // create new PersonalCard
      const newCard = await PersonalCard.create(
        {
          serial,
          branch,
          name,
          ar_name,
          company,
          ar_company,
          job,
          ar_job,
          phone1,
          phone2: phone2 || "",
          phone3: phone3 || "",
          description,
          ar_description,
          website_url: website_url || "",
          map_url: map_url || "",
          tiktok_url: tiktok_url || "",
          instagram_url: instagram_url || "",
          snapChat_url: snapChat_url || "",
          catalog_url: catalog_url || "",
          email: email || "",
          employee,
          count1: count1 || 1,
          price,
          paymentType,
          createdDate,
          uuid: uuidv4(),
          cardImage,
        },
        { returning: true },
      );

      if (newCard) {
        return res.status(201).json({ card: newCard.dataValues });
      } else {
        return next(new CustomError("Something went wrong!", 400));
      }
    });
  } catch (error) {
    if (req.file) deleteUploadImage(cardImagePath);
    return next(new CustomError(error.message, 400));
  }
};
// update card
const updateCard = async (req, res, next) => {
  try {
    createUploadFolder(cardDestination);

    const updatedUploadCardImage = uploadOneImage(cardDestination, "cardImage");

    updatedUploadCardImage(req, res, async (err) => {
      const { id } = req.params;
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ msg: `instanceof ${err.message}` });
      } else if (err) {
        return res.status(400).json({ msg: err.message });
      } else {
        // find card
        const card = await PersonalCard.findOne({ where: { id } });

        let newCardImage = "";

        if (req.file) {
          newCardImage = `${process.env.URL}/media/cards/${req.file.filename}`;
        }

        if (card) {
          if (card.cardImage !== "") {
            const oldCardImage = card.cardImage.split("/").pop();
            if (req.file) {
              deleteUploadImage(`${cardDestination}/${oldCardImage}`);
            } else {
              newCardImage = card.cardImage;
            }
          }

          req.body.cardImage = newCardImage;

          await PersonalCard.update(req.body, {
            where: { id },
          });

          const updatedCard = await PersonalCard.findOne({ where: { id } });

          return res.status(200).json({ card: updatedCard });
        } else {
          if (req.file) {
            deleteUploadImage(`${cardDestination}/${req.file.filename}`);
          }
          return next(new CustomError("This card does not exist", 400));
        }
      }
    });
  } catch (error) {
    return next(new CustomError(error.message, 400));
  }
};
//delete one card
const deleteOneCard = async (req, res, next) => {
  try {
    const { id } = req.params;

    // find card
    const card = await PersonalCard.findOne({ where: { id } });

    if (!card) {
      return next(new CustomError(`This ${id} does not exist`, 400));
    }

    // delete card
    const deleted = await PersonalCard.destroy({ where: { id } });

    if (deleted) {
      if (card.cardImage && card.cardImage !== "") {
        const oldImage = card.cardImage.split("/").pop();
        deleteUploadImage(`${cardDestination}/${oldImage}`);
      }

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

    const card = await PersonalCard.findOne({ where: { id } });
    if (!card) return res.status(404).json({ msg: "Card not found" });

    return res.status(200).json({ card });
  } catch (error) {
    return next(new CustomError(error.message, 400));
  }
};
// get card by UUID && branch
const fetchUserCard = async (req, res, next) => {
  try {
    const { UUID, branch } = req.query;
    if (!UUID) return next(new CustomError("Please select card id", 400));

    const card = await PersonalCard.findOne({ where: { UUID, branch } });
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

    const cards = await PersonalCard.findAll({
      where: whereCondition,
    });

    if (!cards || cards.length === 0) {
      return next(new CustomError("No Data Found within this period", 400));
    }

    const stats = await PersonalCard.findOne({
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
    let startSerial = branch === "infoTech" ? "K" : "KD";
    if (!branch) {
      return next(new CustomError("Please select branch", 400));
    }
    const lastCard = await PersonalCard.findOne({
      where: { branch },
      order: [["createdAt", "DESC"]], // DESC
    });

    if (!lastCard) {
      return res.status(200).json({ serial: `${startSerial}-1` });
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
  fetchUserCard,
  fetchBranchSerial,
};
