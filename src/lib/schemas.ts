import { z } from 'zod';

export const contactSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  companyName: z.string().min(1, 'Company name is required'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(7, 'Please enter a valid phone number'),
  address: z.string().optional(),
  vendorRep: z.string().optional(),
});

const addOnItemSchema = z.object({
  enabled: z.boolean(),
  quantity: z.number().int().min(0),
});

export const enclosureSchema = z.object({
  sideCount: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  hasRoof: z.boolean(),
  mountingMethod: z.enum(['floor', 'wall', 'ceiling', 'suspended']),
  height: z.number().positive('Height must be greater than 0'),
  sideLengths: z.object({
    front: z.number().positive().optional(),
    back: z.number().positive().optional(),
    left: z.number().positive().optional(),
    right: z.number().positive().optional(),
  }),
  panelType: z.enum(['barrierSeptumComposite', 'barrierBackedComposite']),
  addOns: z.object({
    ventBaffle: addOnItemSchema,
    window: addOnItemSchema,
    slideByDoor: addOnItemSchema,
    stripCurtain: addOnItemSchema,
  }),
  color: z.enum(['gray', 'white', 'black', 'tan']),
}).superRefine((data, ctx) => {
  const s = data.sideLengths;

  if (data.sideCount === 1 && !s.front) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Wall length is required', path: ['sideLengths', 'front'] });
  }
  if (data.sideCount === 2) {
    if (!s.front) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Wall 1 length is required', path: ['sideLengths', 'front'] });
    if (!s.left) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Wall 2 length is required', path: ['sideLengths', 'left'] });
  }
  if (data.sideCount === 3) {
    if (!s.back) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Back width is required', path: ['sideLengths', 'back'] });
    if (!s.left) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Left side depth is required', path: ['sideLengths', 'left'] });
    if (!s.right) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Right side depth is required', path: ['sideLengths', 'right'] });
  }
  if (data.sideCount === 4) {
    if (!s.front) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Front length is required', path: ['sideLengths', 'front'] });
    if (!s.back) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Back length is required', path: ['sideLengths', 'back'] });
    if (!s.left) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Left side length is required', path: ['sideLengths', 'left'] });
    if (!s.right) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Right side length is required', path: ['sideLengths', 'right'] });
  }

  if (data.hasRoof && data.sideCount < 3) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Roof requires 3 or 4 sides', path: ['hasRoof'] });
  }
});
