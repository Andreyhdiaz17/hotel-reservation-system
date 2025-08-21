import React from 'react';
import { Hotel, Phone, Mail, MapPin, Facebook, Twitter, Instagram } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo y descripción */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Hotel size={32} className="text-blue-400" />
              <span className="text-xl font-bold">Hotel Elite</span>
            </div>
            <p className="text-gray-300 text-sm">
              Experimenta la hospitalidad de clase mundial en el corazón de la ciudad. 
              Tu comodidad es nuestra prioridad.
            </p>
            <div className="flex space-x-4">
              <Facebook size={20} className="text-gray-400 hover:text-blue-400 cursor-pointer" />
              <Twitter size={20} className="text-gray-400 hover:text-blue-400 cursor-pointer" />
              <Instagram size={20} className="text-gray-400 hover:text-blue-400 cursor-pointer" />
            </div>
          </div>

          {/* Enlaces rápidos */}
          <div>
            <h3 className="font-semibold mb-4">Enlaces Rápidos</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="/rooms" className="text-gray-300 hover:text-white">Habitaciones</a></li>
              <li><a href="/services" className="text-gray-300 hover:text-white">Servicios</a></li>
              <li><a href="/about" className="text-gray-300 hover:text-white">Acerca de</a></li>
              <li><a href="/contact" className="text-gray-300 hover:text-white">Contacto</a></li>
            </ul>
          </div>

          {/* Servicios */}
          <div>
            <h3 className="font-semibold mb-4">Servicios</h3>
            <ul className="space-y-2 text-sm">
              <li className="text-gray-300">WiFi Gratuito</li>
              <li className="text-gray-300">Servicio a la Habitación</li>
              <li className="text-gray-300">Spa & Bienestar</li>
              <li className="text-gray-300">Restaurante</li>
              <li className="text-gray-300">Estacionamiento</li>
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h3 className="font-semibold mb-4">Contacto</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-2">
                <MapPin size={16} className="text-blue-400" />
                <span className="text-gray-300">Calle 123 #45-67, Bogotá</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone size={16} className="text-blue-400" />
                <span className="text-gray-300">+57 1 234 5678</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail size={16} className="text-blue-400" />
                <span className="text-gray-300">info@hotelelite.com</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} Hotel Elite. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;