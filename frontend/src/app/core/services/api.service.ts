import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ---------- Etudiants ----------
  getEtudiants(params?: any): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/etudiants`, { params });
  }
  getEtudiant(ine: string): Observable<any> {
    return this.http.get<any>(`${this.base}/etudiants/${ine}`);
  }
  createEtudiant(data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/etudiants`, data);
  }
  updateEtudiant(ine: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.base}/etudiants/${ine}`, data);
  }
  deleteEtudiant(ine: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/etudiants/${ine}`);
  }
  getEtudiantDiplomes(ine: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/etudiants/${ine}/diplomes`);
  }
  addDiplome(ine: string, data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/etudiants/${ine}/diplomes`, data);
  }
  getMyProfile(): Observable<any> {
    return this.http.get<any>(`${this.base}/etudiants/me`);
  }
  getEtudiantStats(): Observable<any> {
    return this.http.get<any>(`${this.base}/etudiants/stats`);
  }

  // ---------- Formations ----------
  getFormations(params?: any): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/formations`, { params });
  }
  getFormation(id: number): Observable<any> {
    return this.http.get<any>(`${this.base}/formations/${id}`);
  }
  createFormation(data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/formations`, data);
  }
  updateFormation(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.base}/formations/${id}`, data);
  }
  getEmploisDuTemps(formationId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/formations/${formationId}/emplois-du-temps`);
  }
  addEmploiDuTemps(formationId: number, data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/formations/${formationId}/emplois-du-temps`, data);
  }
  getFormateurs(params?: any): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/formations/formateurs`, { params });
  }
  createFormateur(data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/formations/formateurs`, data);
  }
  updateFormateur(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.base}/formations/formateurs/${id}`, data);
  }

  // ---------- Gestion des comptes (ADMIN) ----------
  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/users`);
  }
  createUser(data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/users`, data);
  }
  changeUserPassword(id: number, password: string): Observable<any> {
    return this.http.put<any>(`${this.base}/users/${id}/password`, { password });
  }
  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/users/${id}`);
  }

  // ---------- Communication ----------
  getComptesRendus(params?: any): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/communication/comptes-rendus`, { params });
  }
  getCompteRendu(id: number): Observable<any> {
    return this.http.get<any>(`${this.base}/communication/comptes-rendus/${id}`);
  }
  createCompteRendu(data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/communication/comptes-rendus`, data);
  }
  updateCompteRendu(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.base}/communication/comptes-rendus/${id}`, data);
  }
  deleteCompteRendu(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/communication/comptes-rendus/${id}`);
  }
  getNotifications(): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/communication/notifications`);
  }
  getUnreadCount(): Observable<number> {
    return this.http.get<number>(`${this.base}/communication/notifications/unread-count`);
  }
  markNotifRead(id: number): Observable<any> {
    return this.http.patch<any>(`${this.base}/communication/notifications/${id}/lu`, {});
  }

  // ---------- Administration ----------
  getDocuments(params?: any): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/administration/documents`, { params });
  }
  createDocument(data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/administration/documents`, data);
  }
  updateDocument(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.base}/administration/documents/${id}`, data);
  }
  deleteDocument(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/administration/documents/${id}`);
  }
  getBudgets(params?: any): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/administration/budgets`, { params });
  }
  createBudget(data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/administration/budgets`, data);
  }

  // ---------- Insertion ----------
  getInsertions(params?: any): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/insertion`, { params });
  }
  createInsertion(data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/insertion`, data);
  }
  getStages(): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/insertion/stages`);
  }
  createStage(data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/insertion/stages`, data);
  }
  getPartenaires(): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/insertion/partenaires`);
  }
  createPartenaire(data: any): Observable<any> {
    return this.http.post<any>(`${this.base}/insertion/partenaires`, data);
  }
  getInsertionStats(): Observable<any> {
    return this.http.get<any>(`${this.base}/insertion/stats`);
  }

  // ---------- Upload ----------
  uploadFile(file: File): Observable<{ url: string; filename: string }> {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<any>(`${this.base}/upload`, fd);
  }
}
