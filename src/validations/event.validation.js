import Joi from "joi";

const eventValidationSchema = Joi.object({
  description: Joi.string(),
  date: Joi.date(),
  participants: Joi.array().items(Joi.string()),
});

export default eventValidationSchema