declare namespace App {
  interface Locals {
    email: string; // normalized, from the signed Access token
    name: string; // the name they picked; "" until they do
  }
}
